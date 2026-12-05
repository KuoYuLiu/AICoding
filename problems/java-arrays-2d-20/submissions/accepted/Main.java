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
        int r = sc.nextInt(), c = sc.nextInt(), k = sc.nextInt();
        int[][] g = readGrid(sc, r, c);
        for (int i = 0; i < r; i += k) {
            int[] row = new int[c / k];
            for (int j = 0; j < c; j += k) {
                int s = 0;
                for (int x = i; x < i + k; x++)
                    for (int y = j; y < j + k; y++) s += g[x][y];
                row[j / k] = s / (k * k);
            }
            System.out.println(join(row));
        }
    }
}
