using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Matrix {
        public readonly int R, C;
        public readonly long[,] A;

        public Matrix(int r, int c) {
            R = r;
            C = c;
            A = new long[r, c];
        }

        public Matrix Transpose() {
            var t = new Matrix(C, R);
            for (int i = 0; i < R; i++)
                for (int j = 0; j < C; j++) t.A[j, i] = A[i, j];
            return t;
        }

        public Matrix Multiply(Matrix o) {
            var m = new Matrix(R, o.C);
            for (int i = 0; i < R; i++)
                for (int j = 0; j < o.C; j++)
                    for (int k = 0; k < C; k++) m.A[i, j] += A[i, k] * o.A[k, j];
            return m;
        }

        public void Print() {
            for (int i = 0; i < R; i++) {
                var row = new List<long>();
                for (int j = 0; j < C; j++) row.Add(A[i, j]);
                Console.WriteLine(string.Join(" ", row));
            }
        }
    }

    static void Main()
    {
        int[] rc = Console.ReadLine().Split().Select(int.Parse).ToArray();
        var m = new Matrix(rc[0], rc[1]);
        for (int i = 0; i < rc[0]; i++) {
            long[] row = Console.ReadLine().Split().Select(long.Parse).ToArray();
            for (int j = 0; j < rc[1]; j++) m.A[i, j] = row[j];
        }
        m.Multiply(m.Transpose()).Print();
    }
}
