import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt(), c = sc.nextInt();
        int k = (a > 0 ? 1 : 0) + (b > 0 ? 1 : 0) + (c > 0 ? 1 : 0);
        System.out.println(k);
        System.out.println(a > 0 && b > 0 && c > 0);
        System.out.println(a == 0 || b == 0 || c == 0);
    }
}
