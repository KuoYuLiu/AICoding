import java.util.*;

public class Main {
    static HashSet<String> seen = new HashSet<>();

    static int validate(String line) {
        String[] f = line.split(",", -1);
        if (f.length != 3) throw new IllegalArgumentException("wrong field count");
        int score;
        try {
            score = Integer.parseInt(f[2]);
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("bad score");
        }
        if (score < 0 || score > 100) throw new IllegalArgumentException("score out of range");
        if (!seen.add(f[0])) throw new IllegalArgumentException("duplicate id " + f[0]);
        return score;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), ok = 0;
        long sum = 0;
        for (int i = 1; i <= n; i++) {
            String line = sc.next();
            try {
                sum += validate(line);
                ok++;
            } catch (IllegalArgumentException e) {
                System.out.println("line " + i + ": " + e.getMessage());
            }
        }
        System.out.println("imported " + ok);
        System.out.println(ok == 0 ? "no data" : String.format("%.1f", (double) sum / ok));
    }
}
