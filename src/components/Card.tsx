import React from "react";

export function Card(props: React.PropsWithChildren<{ title: string; right?: React.ReactNode }>) {
  return (
    <div className="card">
      <div className="card-header">
        <div className="card-title">{props.title}</div>
        {props.right}
      </div>
      <div>{props.children}</div>
    </div>
  );
}
