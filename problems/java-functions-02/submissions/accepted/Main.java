import java.util.*;

public class Main {
    static int max2(int a, int b) {
        return a > b ? a : b;
    }

    static int max3(int a, int b, int c) {
        return max2(max2(a, b), c);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.println(max3(sc.nextInt(), sc.nextInt(), sc.nextInt()));
    }
}
