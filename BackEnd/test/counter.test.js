import assert from "node:assert/strict";
import test from "node:test";
import express from "express";
import cookieParser from "cookie-parser";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import router from "../src/routes/Admin/orderFetchRoute.js";
import notifications from "../src/routes/Notification/notificationRoute.js";
import Admin from "../src/model/Admin.js";
import User from "../src/model/user.js";
import Orders from "../src/model/Orders.js";
import Notification from "../src/model/Notification.js";
import { initializeSocket } from "../src/socket.js";

test("counter payment, role checks, QR collection and replay", async t => {
  process.env.JWT_SECRET = "local-fixture-key";
  const id = "1234567890abcdef12345678";
  const customer = "abcdef123456789012345678";
  const order = { _id: id, userId: customer, paymentMethod: "ODC", status: "Pending Payment", orderState: "Processing" };
  let notices = [];
  const events = [];
  initializeSocket({ to: room => ({ emit: event => events.push([room, event]) }) });
  t.mock.method(Admin, "findById", role => ({ select: async () => ({ _id: role, role }) }));
  t.mock.method(User, "find", ({ email }) => ({ collation: () => ({ select: async () => email === "a@example.com" ? [{ _id: customer }] : [] }) }));
  t.mock.method(Orders, "find", filter => ({ populate: () => ({ sort: async () => Object.entries(filter).every(([k,v]) => order[k] === v) ? [order] : [] }) }));
  t.mock.method(Orders, "findOneAndUpdate", (filter, update) => {
    const match = Object.entries(filter).every(([k,v]) => order[k] === v);
    if (match) Object.assign(order, update.$set || update);
    const result = Promise.resolve(match ? { ...order } : null);
    result.populate = () => result;
    return result;
  });
  t.mock.method(mongoose.connection, "transaction", fn => fn({}));
  t.mock.method(Notification, "create", async docs => {
    const notice = { ...docs[0], _id: "notice" };
    notices.push(notice);
    return [notice];
  });
  t.mock.method(Notification, "find", ({ userId }) => ({ populate: () => ({ sort: () => ({ lean: async () =>
    notices.filter(n => n.userId === userId).map(n => ({ ...n, orderId: { ...order } })) }) }) }));
  t.mock.method(Notification, "deleteMany", async filter => {
    notices = notices.filter(n => !Object.entries(filter).every(([k,v]) => n[k] === v));
  });
  const app = express();
  app.use(express.json(), cookieParser());
  app.use("/orders", router);
  app.use("/notifications", notifications);
  const server = app.listen(0, "127.0.0.1");
  await new Promise(resolve => server.once("listening", resolve));
  t.after(() => server.close());
  async function call(path, role, method = "GET", body) {
    const claims = role === "customer" ? { userId: customer } : { adminId: role };
    const cookie = (role === "customer" ? "token=" : "adminToken=") + jwt.sign(claims, process.env.JWT_SECRET);
    return fetch("http://127.0.0.1:" + server.address().port + path, {
      method, headers: { Cookie: cookie, "Content-Type": "application/json" }, body: JSON.stringify(body)
    });
  }
  const lookup = "/orders/pending-payments?email=a@example.com";
  assert.equal((await call(lookup, "staff")).status, 403);
  assert.equal((await (await call(lookup, "manager")).json()).orders.length, 1);
  assert.equal((await (await call(lookup.replace("a@", "b@"), "manager")).json()).orders.length, 0);
  const payment = "/orders/" + id + "/payment";
  assert.equal((await call(payment, "manager", "PATCH")).status, 200);
  assert.equal((await call(payment, "manager", "PATCH")).status, 409);
  assert.equal((await (await call(lookup, "manager")).json()).orders.length, 0);
  assert.equal((await call("/orders/" + id + "/ready", "staff", "PATCH")).status, 200);
  const inbox = async () => (await (await call("/notifications", "customer")).json()).notifications;
  const token = (await inbox())[0].pickupCode;
  notices.push({ _id: "other", title: "Another notification", type: "order", userId: customer, orderId: id });
  const scan = (role, qr) => call("/orders/collect", role, "POST", { token: qr });
  assert.equal((await scan("manager", token)).status, 403);
  assert.equal((await scan("staff", "invalid")).status, 400);
  assert.equal((await scan("staff", token)).status, 200);
  assert.equal((await scan("staff", token)).status, 409);
  assert.equal((await call(payment, "manager", "PATCH")).status, 409);
  assert.equal(order.orderState, "completed");
  assert.deepEqual(await inbox(), []);
  assert.deepEqual(notices.map(n => n._id), ["other"]);
  assert.deepEqual(events.map(e => e[1]), ["new-order", "order-ready", "order-collected"]);
});
