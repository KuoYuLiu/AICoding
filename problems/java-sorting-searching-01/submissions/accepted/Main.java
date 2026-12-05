import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int x = sc.nextInt(), pos = -1;
        for (int i = 0; i < n; i++)
            if (a[i] == x) {
                pos = i + 1;
                break;
            }
        System.out.println(pos);
    }
}
