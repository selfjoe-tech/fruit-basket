export const FooterColumn = ({ heading, links = [] }) => (
<div>
    <h4 className="text-sm font-semibold text-gray-100 mb-4">{heading}</h4>
    <ul className="space-y-2 text-sm text-gray-300">
        {links.map((l) => (
        <li key={l.label}>
            <a href={l.href || '#'} className="hover:underline">
            {l.label}
            </a>
        </li>
    ))}
    </ul>
</div>
);