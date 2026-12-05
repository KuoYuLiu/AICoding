import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), pos = 0, neg = 0;
        for (int i = 0; i < n; i++) {
            int x = sc.nextInt();
            if (x > 0) pos += x;
            else if (x < 0) neg += x;
        }
        System.out.println(pos + " " + neg);
    }
}
