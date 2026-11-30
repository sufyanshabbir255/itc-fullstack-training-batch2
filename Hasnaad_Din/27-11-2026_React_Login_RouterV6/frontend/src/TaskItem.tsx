type TaskItemProps = {
  text: string;

  priority: string;

  done: boolean;

  onToggle: () => void;
  onDelete: () => void;
};
function TaskItem(props: TaskItemProps) {
  return (
    <li>
      <input type="checkbox" checked={props.done} onChange={props.onToggle} />

      <span style={{ textDecoration: props.done ? "line-through" : "none" }}>
        {props.text}
      </span>
      <span className={"badge " + props.priority}>{props.priority}</span>
      <button className="delete" onClick={props.onDelete}>
        Delete
      </button>
    </li>
  );
}
export default TaskItem;
