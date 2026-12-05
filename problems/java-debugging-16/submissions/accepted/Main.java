import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int w = sc.nextInt(), d = sc.nextInt();
        System.out.println(((w + d % 7) % 7 + 7) % 7);
    }
}
