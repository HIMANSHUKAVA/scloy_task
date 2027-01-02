
import warehouse from "../Model/War.js";

// 1. ADD WAREHOUSE
export async function add(req, res) {
    try {
        const {
            warehouseName,
            warehouseCode,
            address,
            city,
            state,
            pincode,
            contactPerson,
            contactNumber,
            status
        } = req.body;

        if (
            !warehouseName ||
            !warehouseCode ||
            !address ||
            !city ||
            !state ||
            !pincode ||
            !contactPerson ||
            !contactNumber
        ) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        const exist = await warehouse.findOne({
            warehouseCode: warehouseCode.trim().toUpperCase()
        });

        if (exist) {
            return res.status(409).json({
                message: "Warehouse code already exists"
            });
        }

        const data = await warehouse.create({
            warehouseName,
            warehouseCode: warehouseCode.trim().toUpperCase(),
            address,
            city,
            state,
            pincode,
            contactPerson,
            contactNumber,
            status: status || "Active"
        });

        return res.status(201).json({
            message: "Warehouse added successfully",
            data
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


// 2. VIEW ALL WAREHOUSES
export async function view(req, res) {
    try {
        const data = await warehouse.find().sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Warehouse list fetched successfully",
            data
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


// 3. VIEW SINGLE WAREHOUSE
export async function viewById(req, res) {
    try {
        const data = await warehouse.findById(req.params.id);

        if (!data) {
            return res.status(404).json({
                message: "Warehouse not found"
            });
        }

        return res.status(200).json({
            message: "Warehouse fetched successfully",
            data
        });

    } catch (error) {
        console.log(error);

        return res.status(400).json({
            message: "Invalid warehouse ID"
        });
    }
}


// 4. UPDATE WAREHOUSE
export async function update(req, res) {
    try {
        const {
            warehouseName,
            warehouseCode,
            address,
            city,
            state,
            pincode,
            contactPerson,
            contactNumber,
            status
        } = req.body;

        if (warehouseCode) {
            const exist = await warehouse.findOne({
                warehouseCode: warehouseCode.trim().toUpperCase(),
                _id: { $ne: req.params.id }
            });

            if (exist) {
                return res.status(409).json({
                    message: "Warehouse code already exists"
                });
            }
        }

        const data = await warehouse.findByIdAndUpdate(
            req.params.id,
            {
                warehouseName,
                warehouseCode: warehouseCode?.trim().toUpperCase(),
                address,
                city,
                state,
                pincode,
                contactPerson,
                contactNumber,
                status
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!data) {
            return res.status(404).json({
                message: "Warehouse not found"
            });
        }

        return res.status(200).json({
            message: "Warehouse updated successfully",
            data
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


// 5. DELETE WAREHOUSE
export async function deleteWarehouse(req, res) {
    try {
        const data = await warehouse.findById(req.params.id);

        if (!data) {
            return res.status(404).json({
                message: "Warehouse not found"
            });
        }

        await warehouse.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            message: "Warehouse deleted successfully"
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}


// 6. CHANGE WAREHOUSE STATUS
export async function changeStatus(req, res) {
    try {
        const data = await warehouse.findById(req.params.id);

        if (!data) {
            return res.status(404).json({
                message: "Warehouse not found"
            });
        }

        data.status =
            data.status === "Active" ? "Inactive" : "Active";

        await data.save();

        return res.status(200).json({
            message: "Warehouse status updated successfully",
            data
        });

    } catch (error) {
        console.log(error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
}
