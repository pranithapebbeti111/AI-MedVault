const AuditLog = require("../models/AuditLog");

const ACTIONS = [
    "SHARE_CREATED",
    "SHARE_VALIDATED",
    "DOCUMENT_VIEWED",
    "DOCUMENT_DOWNLOADED",
    "SHARE_REVOKED"
];
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

const parsePositiveInteger = (value, fallback) => {
    if (value === undefined) {
        return fallback;
    }

    if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) {
        return null;
    }

    const parsed = Number(value);
    return Number.isSafeInteger(parsed) ? parsed : null;
};

const getPagination = (req, res) => {
    const page = parsePositiveInteger(req.query.page, 1);
    const limit = parsePositiveInteger(req.query.limit, DEFAULT_LIMIT);

    if (
        page === null ||
        limit === null ||
        limit > MAX_LIMIT ||
        !Number.isSafeInteger((page - 1) * limit)
    ) {
        res.status(400).json({
            success: false,
            message: `Invalid pagination. Page must be a positive integer and limit must be between 1 and ${MAX_LIMIT}.`
        });
        return null;
    }

    return { page, limit, skip: (page - 1) * limit };
};

const respondWithAuditLogs = async (res, filter, pagination, populate) => {
    try {
        const [logs, total] = await Promise.all([
            AuditLog.find(filter)
                .select("patient actor actorRole action shareAccess medicalRecord details createdAt")
                .populate(populate)
                .sort({ createdAt: -1, _id: -1 })
                .skip(pagination.skip)
                .limit(pagination.limit)
                .lean(),
            AuditLog.countDocuments(filter)
        ]);

        res.status(200).json({
            success: true,
            logs,
            pagination: {
                page: pagination.page,
                limit: pagination.limit,
                total,
                totalPages: Math.ceil(total / pagination.limit)
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Unable to fetch audit history"
        });
    }
};

const getMyAuditLogs = async (req, res) => {
    const pagination = getPagination(req, res);
    if (!pagination) return;

    const filter = { patient: req.user.id };
    const { action } = req.query;

    if (action !== undefined) {
        if (typeof action !== "string" || !ACTIONS.includes(action)) {
            return res.status(400).json({
                success: false,
                message: "Invalid audit action filter"
            });
        }
        filter.action = action;
    }

    await respondWithAuditLogs(res, filter, pagination, [
        { path: "actor", select: "name role" },
        { path: "medicalRecord", select: "title documentType" }
    ]);
};

const getMyActivity = async (req, res) => {
    const pagination = getPagination(req, res);
    if (!pagination) return;

    await respondWithAuditLogs(
        res,
        { actor: req.user.id },
        pagination,
        [
            { path: "actor", select: "name role" },
            { path: "patient", select: "name" },
            { path: "medicalRecord", select: "title documentType" }
        ]
    );
};

module.exports = { getMyAuditLogs, getMyActivity };
