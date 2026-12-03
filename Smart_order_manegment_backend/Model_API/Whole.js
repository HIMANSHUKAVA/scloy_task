import whole_model from "../Model/whallsellarmodel.js";

export async function Addwholesellar(wholesellar) {
  const result = await whole_model.create(wholesellar);

  return result;
}

export async function Viewwholesellar() {
  const result = await whole_model.find().sort({ createdAt: -1 })

  return result;
}

export async function Finddetailwholsellar(id) {
  const result = await whole_model.findById(id);

  return result;
}




export async function UpdateWholesellar(id, wholesellar) {
  const result = await whole_model.findByIdAndUpdate(id, wholesellar, {
    returnDocument: "after",
    runValidators: true,
  });

  return result;
}
export async function Deletewholsellar(id) {
  const result = await whole_model.findByIdAndDelete(id);
  return result;
}
