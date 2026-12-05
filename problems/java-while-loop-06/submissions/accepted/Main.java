import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int x = sc.nextInt();
        while (x < 0 || x > 100) {
            System.out.println("invalid: " + x);
            x = sc.nextInt();
        }
        System.out.println("ok: " + x);
    }
}
