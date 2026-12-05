import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int[] t = new int[7];
        for (int i = 0; i < 7; i++) t[i] = sc.nextInt();
        int hi = 0, lo = 0;
        for (int i = 1; i < 7; i++) {
            if (t[i] > t[hi]) hi = i;
            if (t[i] < t[lo]) lo = i;
        }
        System.out.println((hi + 1) + " " + (t[hi] - t[lo]));
    }
}
