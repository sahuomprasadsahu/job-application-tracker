import ApplicationCard from './ApplicationCard.jsx';

export default function ApplicationList({ items, ...actions }) {
  if (!items.length) return <p>No applications found.</p>;
  return items.map((item) => <ApplicationCard key={item._id} item={item} {...actions} />);
}
