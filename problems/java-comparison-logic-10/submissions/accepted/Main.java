import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int[] a = new int[4], b = new int[4];
        for (int i = 0; i < 4; i++) a[i] = sc.nextInt();
        for (int i = 0; i < 4; i++) b[i] = sc.nextInt();
        boolean overlap = a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
        System.out.println(overlap ? "overlap" : "separate");
    }
}
