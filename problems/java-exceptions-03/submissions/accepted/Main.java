import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int k = 0; k < n; k++) a[k] = sc.nextInt();
        int q = sc.nextInt();
        for (int k = 0; k < q; k++) {
            int i = sc.nextInt();
            try {
                System.out.println(a[i]);
            } catch (ArrayIndexOutOfBoundsException e) {
                System.out.println("index out of range");
            }
        }
    }
}
