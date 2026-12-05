import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int a = sc.nextInt(), b = sc.nextInt();
        System.out.println(b != 0 && a / b > 2 ? "yes" : "no");
        System.out.println(b == 0 || a % b == 0 ? "yes" : "no");
    }
}
