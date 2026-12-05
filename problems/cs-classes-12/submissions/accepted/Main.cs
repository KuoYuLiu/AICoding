using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Player : IComparable<Player> {
        public string Name;
        public int Score;

        public Player(string name, int score) {
            Name = name;
            Score = score;
        }

        public int CompareTo(Player o) {
            if (Score != o.Score) return o.Score.CompareTo(Score);
            return string.CompareOrdinal(Name, o.Name);
        }
    }

    static void Main()
    {
        int n = int.Parse(Console.ReadLine());
        var ps = new List<Player>();
        for (int i = 0; i < n; i++) {
            string[] p = Console.ReadLine().Split();
            ps.Add(new Player(p[0], int.Parse(p[1])));
        }
        ps.Sort();
        for (int i = 0; i < n; i++) Console.WriteLine((i + 1) + ". " + ps[i].Name + " " + ps[i].Score);
    }
}
