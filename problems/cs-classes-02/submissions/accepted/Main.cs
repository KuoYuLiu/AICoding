using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Student {
        public string Name;
        public int Score;

        public Student(string name, int score) {
            Name = name;
            Score = score;
        }

        public bool IsPass() {
            return Score >= 60;
        }

        public string Describe() {
            return Name + " " + Score + (IsPass() ? " pass" : " fail");
        }
    }

    static void Main()
    {
        int n = int.Parse(Console.ReadLine()), passed = 0;
        for (int i = 0; i < n; i++) {
            string[] p = Console.ReadLine().Split();
            var s = new Student(p[0], int.Parse(p[1]));
            Console.WriteLine(s.Describe());
            if (s.IsPass()) passed++;
        }
        Console.WriteLine(passed);
    }
}
