import { GridList } from "@senvenli/react/collection";
import { Badge, Icon } from "@senvenli/react/display";

const DEVICES = [
  { id: "d1", name: "Front desk tablet", seen: "Seen today", isOnline: true },
  { id: "d2", name: "Workshop printer", seen: "Seen on March 12", isOnline: false },
];

export default function Example() {
  return (
    <div className="w-[28rem] max-w-full">
      <GridList
        aria-label="Devices"
        variant="flat"
        items={DEVICES}
        renderItem={(device) => ({
          id: device.id,
          leading: <Icon name="monitor" size="small" tile="square" />,
          title: device.name,
          description: device.seen,
          trailing: <Badge tone={device.isOnline ? "success" : "neutral"}>{device.isOnline ? "Online" : "Offline"}</Badge>,
        })}
      />
    </div>
  );
}
