# Snake

A small Snake game in Java (Swing), no libraries needed. Java 8 or newer.

```bash
javac -d out src/com/*.java
java -cp out:src com.Main        # on Windows: out;src
```

Arrow keys steer, P pauses, Enter restarts after a game over.

Self-check:

```bash
javac -d out src/com/*.java test/com/*.java
java -ea -cp out:src com.GameTest
```
