import java.util.*;

public class Main {
    static int fill(char[][] m, int x, int y) {
        if (x < 0 || x >= m.length || y < 0 || y >= m[0].length || m[x][y] != '.') return 0;
        m[x][y] = '*';
        return 1 + fill(m, x + 1, y) + fill(m, x - 1, y) + fill(m, x, y + 1) + fill(m, x, y - 1);
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt();
        sc.nextInt();
        char[][] m = new char[r][];
        for (int i = 0; i < r; i++) m[i] = sc.next().toCharArray();
        int sr = sc.nextInt(), scol = sc.nextInt();
        int n = fill(m, sr - 1, scol - 1);
        for (char[] row : m) System.out.println(new String(row));
        System.out.println(n);
    }
}
