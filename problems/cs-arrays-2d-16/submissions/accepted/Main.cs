using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    static int[] ReadInts() {
        return Console.ReadLine().Split().Select(int.Parse).ToArray();
    }

    static void Main()
    {
        int[] rc = ReadInts();
        int r = rc[0], c = rc[1];
        string[] m = new string[r];
        int x = 0, y = 0;
        for (int i = 0; i < r; i++) {
            m[i] = Console.ReadLine().Trim();
            int j = m[i].IndexOf('S');
            if (j >= 0) {
                x = i;
                y = j;
            }
        }
        string cmd = Console.ReadLine().Trim();
        int steps = 0;
        foreach (char ch in cmd) {
            int nx = x, ny = y;
            if (ch == 'U') nx--;
            else if (ch == 'D') nx++;
            else if (ch == 'L') ny--;
            else ny++;
            if (nx >= 0 && nx < r && ny >= 0 && ny < c && m[nx][ny] != '#') {
                x = nx;
                y = ny;
                steps++;
            }
        }
        Console.WriteLine((x + 1) + " " + (y + 1) + " " + steps);
    }
}
