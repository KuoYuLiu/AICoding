import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), total = 0;
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            int steps = sc.nextInt();
            int bonus = steps >= 10000 ? 50 : 10;
            total += bonus;
            sb.append(i > 0 ? " " : "").append(bonus);
        }
        System.out.println(sb);
        System.out.println(total);
    }
}
