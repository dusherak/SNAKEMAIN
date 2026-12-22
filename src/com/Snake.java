package com;

import java.util.ArrayList;

public class Snake {
    private Direction direction = Direction.RIGHT;
    private Direction moved = Direction.RIGHT;       // direction of the last step
    private final Point head;
    private final ArrayList<Point> tail = new ArrayList<>();

    public Snake(int x, int y) {
        head = new Point(x, y);

        for (int i = 1; i <= 3; i++) {
            tail.add(new Point(x - 10 * i, y));
        }
    }

    public void move() {
        tail.add(0, new Point(head));
        tail.remove(tail.size() - 1);

        head.move(direction, 10);
        moved = direction;
    }

    public void addTail() {
        tail.add(new Point(tail.get(tail.size() - 1)));
    }

    // Compared with the last step, not the last key: two quick keys can't turn the snake back on itself.
    public void turn(Direction d) {
        if (d.isX() != moved.isX()) {
            direction = d;
        }
    }

    public ArrayList<Point> getTail() {
        return tail;
    }

    public Point getHead() {
        return head;
    }
}
