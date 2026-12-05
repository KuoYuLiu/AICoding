import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int cur = 1, total = 0, moved = 0;
        while (true) {
            int x = sc.nextInt();
            if (x == 0) break;
            if (x == cur) continue;
            int d = Math.abs(x - cur);
            moved += d;
            total += d * 2 + 5;
            cur = x;
        }
        System.out.println(total + " " + moved);
    }
}
