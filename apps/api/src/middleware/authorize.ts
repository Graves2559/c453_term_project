export function authorizeRoles(...allowedRoles: string[]) {
	return (req: any, res: any, next: any) => {
		const role = req.user?.role;
		if (!role) {
			return res.status(401).json({ error: "Authentication required" });
		}

		if (!allowedRoles.includes(role)) {
			return res.status(403).json({ error: "You do not have permission to access this resource" });
		}

		next();
	};
}