import java.util.*;

public class Main {
    static int[][] readGrid(Scanner sc, int r, int c) {
        int[][] g = new int[r][c];
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) g[i][j] = sc.nextInt();
        return g;
    }

    static String join(int[] row) {
        StringBuilder sb = new StringBuilder();
        for (int j = 0; j < row.length; j++) sb.append(j > 0 ? " " : "").append(row[j]);
        return sb.toString();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt(), k = sc.nextInt(), c = sc.nextInt();
        int[][] a = readGrid(sc, r, k), b = readGrid(sc, k, c);
        for (int i = 0; i < r; i++) {
            int[] row = new int[c];
            for (int j = 0; j < c; j++)
                for (int t = 0; t < k; t++) row[j] += a[i][t] * b[t][j];
            System.out.println(join(row));
        }
    }
}
