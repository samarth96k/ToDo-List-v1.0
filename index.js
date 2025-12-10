import express from "express";
import bodyParser from "body-parser";
import pg from "pg";

const app = express();
const port = 3000;
const db = new pg.Client({
  user:"postgres",
  host:"localhost",
  database:"world",
  password:"root",
  port:5432
});

db.connect();
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let items = [];
  // { id: 1, title: "Buy milk" },
  // { id: 2, title: "Finish homework" },

app.get("/", async (req, res) => {
  try{
    let result =await db.query("SELECT * from item ORDER BY id;");
    items = result.rows
    console.log(result.rows);
  }catch(err){
    res.render("index.js");
    console.log("Error Caught",err.stack);
  }
  res.render("index.ejs", {
    listTitle: "Today",
    listItems: items,
  }); 
}); 

app.post("/add",async(req, res) => {
  const NEW_item = req.body.newItem;
  let result = await db.query("INSERT INTO item(title) VALUES ($1)",[NEW_item]);
  // items.push({ title: item });
  res.redirect("/");
});

app.post("/edit",async (req, res) => {
  console.log(req.body);
  let item_id = req.body.updatedItemId;
  let updated_title = req.body.updatedItemTitle;
  try{
    await db.query("UPDATE item SET title = $1 WHERE id = $2",[updated_title,item_id]);
  }catch(err){
    console.log(err.stack);
    res.status(400);
  }
  res.redirect("/");
});

app.post("/delete",async (req, res) => {
  console.log(req.body);
  try{
    await db.query("DELETE FROM item where id = $1",[req.body.deleteItemId]);
  }catch(Error){
    console.log("Error", console.error());
    res.status(400);
  }
  res.redirect("/");
});

app.listen(port, () => {
  console.log(`Server running on port ${port}`);
});
