import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), t = sc.nextInt();
        int pos = -1, val = 0;
        for (int i = 0; i < n; i++) {
            int x = sc.nextInt();
            if (x > t) {
                pos = i + 1;
                val = x;
                break;
            }
        }
        System.out.println(pos < 0 ? "none" : pos + " " + val);
    }
}
