export const ContactItem = ({ Icon, heading, children }) => (
  <div className="flex items-start gap-4">
    <div className="text-gray-800 dark:text-gray-200 mt-1">
      <Icon className="w-6 h-6" />
    </div>
    <div>
      <div className="text-sm font-semibold text-gray-900">{heading}</div>
      <div className="mt-2 text-sm text-gray-700">{children}</div>
    </div>
  </div>
);