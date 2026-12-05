import java.util.*;

public class Main {
    static long[][] multiply(long[][] a, long[][] b) {
        int r = a.length, k = a[0].length, c = b[0].length;
        if (k != b.length) throw new IllegalArgumentException("size mismatch: " + r + "x" + k + " * " + b.length + "x" + c);
        long[][] m = new long[r][c];
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++)
                for (int t = 0; t < k; t++) m[i][j] += a[i][t] * b[t][j];
        return m;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int k = sc.nextInt();
        long[][][] ms = new long[k][][];
        for (int n = 0; n < k; n++) {
            int r = sc.nextInt(), c = sc.nextInt();
            ms[n] = new long[r][c];
            for (int i = 0; i < r; i++)
                for (int j = 0; j < c; j++) ms[n][i][j] = sc.nextLong();
        }
        try {
            long[][] res = ms[0];
            for (int i = 1; i < k; i++) res = multiply(res, ms[i]);
            for (long[] row : res) {
                StringBuilder sb = new StringBuilder();
                for (int j = 0; j < row.length; j++) sb.append(j > 0 ? " " : "").append(row[j]);
                System.out.println(sb);
            }
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
