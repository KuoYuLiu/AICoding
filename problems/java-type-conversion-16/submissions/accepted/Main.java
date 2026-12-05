import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        double s = 0;
        for (int i = 0; i < n; i++) s += 0.1;
        System.out.println(s == n * 0.1 ? "equal" : "not equal");
        System.out.println(Math.abs(s - n * 0.1) < 1e-9 ? "close" : "far");
    }
}
