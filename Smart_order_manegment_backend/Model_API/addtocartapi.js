import add_to_cart_model from "../Model/addtocartmodel.js";
import product_model from "../Model/ProductModel.js";
export async function Addcart(userid, productid) {
  try {
    const result = await add_to_cart_model.findOneAndUpdate(
      { userId: userid },
      {
        $addToSet: {
          products: { productId: productid },
        },
      },
      {
        new: true,
        upsert: true,
      },
    );

    return result;
  } catch (error) {
    throw error;
  }
}

export async function viewcart(userid) {
  try {
    const deta = await add_to_cart_model.findOne({
      userId: userid,
    }).sort({ createdAt: -1 });

    if (!deta) {
      return [];
    }

    const cart = [];

    for (const product of deta.products) {
      const cart_deta = await product_model.findById(product.productId);

      if (cart_deta) {
        cart.push(cart_deta);
      }
    }

    return cart;
  } catch (error) {
    throw error;
  }
}
export async function remove_cart(productid, userid) {
  const result = await add_to_cart_model.updateOne(
    {
      userId: userid,
      "products.productId": productid,
    },
    {
      $pull: {
        products: {
          productId: productid,
        },
      },
    },
  );

  // console.log("Remove Result:", result);

  return result.modifiedCount > 0;
}
