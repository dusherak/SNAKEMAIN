package com;

import java.awt.event.KeyEvent;
import java.util.HashSet;

/** Self-check. Run: javac -d out src/com/*.java test/com/*.java && java -ea -cp out:src com.GameTest */
public class GameTest {
    private static void press(Game game, int key) {
        KeyEvent e = new KeyEvent(game, KeyEvent.KEY_PRESSED, 0, 0, key, KeyEvent.CHAR_UNDEFINED);
        game.getKeyListeners()[0].keyPressed(e);
    }

    private static HashSet<String> squares(Snake s) {
        HashSet<String> all = new HashSet<>();
        all.add(s.getHead().toString());
        for (Point p : s.getTail()) all.add(p.toString());
        return all;
    }

    public static void main(String[] args) {
        Snake s = new Snake(100, 100);
        assert squares(s).size() == 4 && !squares(s).contains("(0, 0)") : "the tail starts behind the head";
        s.turn(Direction.UP);
        s.turn(Direction.LEFT);                       // two keys before the next step must not reverse the snake
        s.move();
        assert squares(s).size() == 4 : "quick turns made the snake bite itself";
        s.addTail();
        s.move();
        assert s.getTail().size() == 4 && squares(s).size() == 5 : "eating adds one square";

        Game game = new Game();
        assert game.image != null : "the cherry picture loads";
        press(game, KeyEvent.VK_P);
        assert game.status == GameStatus.RUNNING : "any key starts the game, P too";
        press(game, KeyEvent.VK_P);
        assert game.status == GameStatus.PAUSED;
        press(game, KeyEvent.VK_P);
        assert game.status == GameStatus.RUNNING;
        for (int i = 0; i < 200 && game.status == GameStatus.RUNNING; i++) game.update();
        assert game.status == GameStatus.GAME_OVER : "running into the wall ends the game";
        press(game, KeyEvent.VK_P);
        press(game, KeyEvent.VK_P);
        assert game.status == GameStatus.GAME_OVER : "pausing must not bring a dead snake back";
        press(game, KeyEvent.VK_ENTER);
        assert game.status == GameStatus.RUNNING;
        System.out.println("OK");
        System.exit(0);
    }
}
