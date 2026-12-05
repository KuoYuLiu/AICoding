import java.util.*;

public class Main {
    static class ScoreException extends Exception {
        ScoreException(String name) {
            super("bad score for " + name);
        }
    }

    static int checkScore(String name, int score) throws ScoreException {
        if (score < 0 || score > 100) throw new ScoreException(name);
        return score;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), ok = 0;
        long sum = 0;
        for (int i = 0; i < n; i++) {
            String name = sc.next();
            int score = sc.nextInt();
            try {
                sum += checkScore(name, score);
                ok++;
            } catch (ScoreException e) {
                System.out.println(e.getMessage());
            }
        }
        System.out.println(ok == 0 ? "no valid scores" : String.format("%.1f", (double) sum / ok));
    }
}
