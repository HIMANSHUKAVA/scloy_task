
import {
  Addstock,
  ProductWiseStock,
  UpdateWarehouseStock,
  Viewstock,
  ViewstockById,
  warehouseviseproduct,
} from "../Model_API/Stockapi.js";

// 1. Add Warehouse Stock
export async function addstock(req, res) {
  try {
    const result = await Addstock(req.body);

    res.status(201).json({
      success: true,
      message: "Warehouse stock added successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 2. View All Stock
export async function viewstock(req, res) {
  try {
    const result = await Viewstock();

    res.status(200).json({
      success: true,
      message: "Warehouse stock fetched successfully",
      data: result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

// 3. View Stock By ID
export async function viewstockbyid(req, res) {
  try {
    const result = await ViewstockById(req.params.id);

    if (!result) {
      throw new Error("Warehouse stock not found");
    }

    res.status(200).json({
      success: true,
      message: "Warehouse stock fetched successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 4. View Warehouse-wise Products
export async function warehousewiseproduct(req, res) {
  try {
    const result = await warehouseviseproduct(req.params.id);

    res.status(200).json({
      success: true,
      message: "Warehouse products fetched successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 5. View Product-wise Warehouse Stock
export async function productwisestock(req, res) {
  try {
    const result = await ProductWiseStock(req.params.id);

    res.status(200).json({
      success: true,
      message: "Product warehouse stock fetched successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

// 6. Update Warehouse Stock
export async function updatewarehousestock(req, res) {
  try {
    const result = await UpdateWarehouseStock(
      req.params.id,
      req.body
    );

    res.status(200).json({
      success: true,
      message: "Warehouse stock updated successfully",
      data: result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}
