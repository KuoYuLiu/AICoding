import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), prev = sc.nextInt(), cur = 1, best = 1;
        for (int i = 1; i < n; i++) {
            int x = sc.nextInt();
            cur = x > prev ? cur + 1 : 1;
            if (cur > best) best = cur;
            prev = x;
        }
        System.out.println(best);
    }
}
