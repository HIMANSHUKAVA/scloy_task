import {Addwholesellar , Deletewholsellar  , Finddetailwholsellar , UpdateWholesellar , Viewwholesellar} from "../Model_API/Whole.js"




// 1. Add Wholesaler
export async function AddWholesellarController(req, res) {
    try {
        const result = await Addwholesellar(req.body);

        res.status(201).json({
            message: "Wholesaler added successfully",
            data: result
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}


// 2. View All Wholesalers
export async function ViewWholesellarController(req, res) {
    try {
        const result = await Viewwholesellar();

        res.status(200).json({
            message: "Wholesalers fetched successfully",
            data: result
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}


// 3. Find Wholesaler By ID
export async function FindWholesellarController(req, res) {
    try {
        const { id } = req.params;

        const result = await Finddetailwholsellar(id);

        if (!result) {
            return res.status(404).json({
                message: "Wholesaler not found"
            });
        }

        res.status(200).json({
            message: "Wholesaler found successfully",
            data: result
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}


// 4. Update Wholesaler
export async function UpdateWholesellarController(req, res) {
    try {
        const { id } = req.params;

        const result = await UpdateWholesellar(id, req.body);

        if (!result) {
            return res.status(404).json({
                message: "Wholesaler not found"
            });
        }

        res.status(200).json({
            message: "Wholesaler updated successfully",
            data: result
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}


// 5. Delete Wholesaler
export async function DeleteWholesellarController(req, res) {
    try {
        const { id } = req.params;

        const result = await Deletewholsellar(id);

        if (!result) {
            return res.status(404).json({
                message: "Wholesaler not found"
            });
        }

        res.status(200).json({
            message: "Wholesaler deleted successfully",
            data: result
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
}