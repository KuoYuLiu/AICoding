import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();
        int x = 0, y = 0, steps = 0;
        while (x != c && y != c && steps < 1000) {
            if (x == 0) x = a;
            else if (y == b) y = 0;
            else {
                int t = Math.min(x, b - y);
                x -= t;
                y += t;
            }
            steps++;
        }
        System.out.println(x == c || y == c ? steps : -1);
    }
}
