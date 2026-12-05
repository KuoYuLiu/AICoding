using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class ScoreException : Exception {
        public ScoreException(string name) : base("bad score for " + name) {
        }
    }

    static int checkScore(string name, int score) {
        if (score < 0 || score > 100) throw new ScoreException(name);
        return score;
    }

    static void Main()
    {
        int n = int.Parse(Console.ReadLine()), ok = 0;
        long sum = 0;
        for (int i = 0; i < n; i++) {
            string[] p = Console.ReadLine().Split();
            try {
                sum += checkScore(p[0], int.Parse(p[1]));
                ok++;
            } catch (ScoreException e) {
                Console.WriteLine(e.Message);
            }
        }
        Console.WriteLine(ok == 0 ? "no valid scores" : ((double)sum / ok).ToString("F1"));
    }
}
