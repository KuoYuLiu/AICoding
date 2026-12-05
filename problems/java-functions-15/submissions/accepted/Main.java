import java.util.*;

public class Main {
    static int total = 0, combo = 0;

    static void hit(int kind) {
        if (kind == 3) {
            total = total >= 30 ? total - 30 : 0;
            combo = 0;
            return;
        }
        total += kind == 1 ? 10 : 50;
        if (++combo == 3) {
            total += 100;
            combo = 0;
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        for (int i = 0; i < n; i++) hit(sc.nextInt());
        System.out.println(total);
    }
}
