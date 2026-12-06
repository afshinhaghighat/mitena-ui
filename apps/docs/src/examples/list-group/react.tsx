import { Badge, Grid, ListGroup, ListGroupItem } from "@mitena-ui/react";

export default function Example() {
  return (
    <Grid min="16rem" gap={6}>
      <ListGroup aria-label="Mail folders">
        <ListGroupItem href="#inbox" current meta={<Badge tone="info">12</Badge>}>Inbox</ListGroupItem>
        <ListGroupItem href="#starred" meta="4">Starred</ListGroupItem>
        <ListGroupItem href="#sent">Sent</ListGroupItem>
        <ListGroupItem href="#archive" disabled>Archive</ListGroupItem>
      </ListGroup>
      <ListGroup aria-label="Plan details">
        <ListGroupItem meta="Pro">Plan</ListGroupItem>
        <ListGroupItem meta="8 of 10">Seats</ListGroupItem>
        <ListGroupItem meta="Mar 1, 2027">Renews</ListGroupItem>
      </ListGroup>
    </Grid>
  );
}
