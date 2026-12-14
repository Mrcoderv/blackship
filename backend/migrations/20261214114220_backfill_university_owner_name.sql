-- Universities created through the API had no owner name, which left the partner filter empty.
UPDATE university u SET created_by_enterprise_name = e.name
FROM enterprise e
WHERE e.enterprise_id = u.created_by_enterprise_id AND btrim(u.created_by_enterprise_name) = '';
