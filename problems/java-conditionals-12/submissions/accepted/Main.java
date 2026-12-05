import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int x = sc.nextInt(), y = sc.nextInt();
        if (x == 0 && y == 0) System.out.println("origin");
        else if (y == 0) System.out.println("x-axis");
        else if (x == 0) System.out.println("y-axis");
        else if (x > 0) System.out.println(y > 0 ? 1 : 4);
        else System.out.println(y > 0 ? 2 : 3);
    }
}
