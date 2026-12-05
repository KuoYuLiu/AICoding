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
        int n = sc.nextInt();
        int[][] g = readGrid(sc, n, n);
        for (int i = 0; i < n; i++) {
            int[] row = new int[n];
            for (int j = 0; j < n; j++) row[j] = g[n - 1 - j][i];
            System.out.println(join(row));
        }
    }
}
