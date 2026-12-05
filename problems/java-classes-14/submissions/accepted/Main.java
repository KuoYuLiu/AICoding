import java.util.*;

public class Main {
    static class Matrix {
        final int r, c;
        final long[][] a;

        Matrix(int r, int c) {
            this.r = r;
            this.c = c;
            a = new long[r][c];
        }

        Matrix transpose() {
            Matrix t = new Matrix(c, r);
            for (int i = 0; i < r; i++)
                for (int j = 0; j < c; j++) t.a[j][i] = a[i][j];
            return t;
        }

        Matrix multiply(Matrix o) {
            Matrix m = new Matrix(r, o.c);
            for (int i = 0; i < r; i++)
                for (int j = 0; j < o.c; j++)
                    for (int k = 0; k < c; k++) m.a[i][j] += a[i][k] * o.a[k][j];
            return m;
        }

        void print() {
            for (long[] row : a) {
                StringBuilder sb = new StringBuilder();
                for (int j = 0; j < c; j++) sb.append(j > 0 ? " " : "").append(row[j]);
                System.out.println(sb);
            }
        }
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt(), c = sc.nextInt();
        Matrix m = new Matrix(r, c);
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) m.a[i][j] = sc.nextLong();
        m.multiply(m.transpose()).print();
    }
}
