using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Employee {
        public string Name;
        public long Base;

        public Employee(string name, long baseSalary) {
            Name = name;
            Base = baseSalary;
        }

        public virtual long Salary() {
            return Base;
        }
    }

    class Manager : Employee {
        long bonus;

        public Manager(string name, long baseSalary, long bonus) : base(name, baseSalary) {
            this.bonus = bonus;
        }

        public override long Salary() {
            return base.Salary() + bonus;
        }
    }

    class Intern : Employee {
        public Intern(string name, long baseSalary) : base(name, baseSalary) {}

        public override long Salary() {
            return base.Salary() / 2;
        }
    }

    static string[] T;
    static int K;

    static string Next() {
        return T[K++];
    }

    static int NextInt() {
        return int.Parse(T[K++]);
    }

    static long NextLong() {
        return long.Parse(T[K++]);
    }

    static void Main()
    {
        T = Console.In.ReadToEnd().Split((char[])null, StringSplitOptions.RemoveEmptyEntries);
        K = 0;
        int n = NextInt();
        long total = 0;
        for (int i = 0; i < n; i++) {
            string kind = Next(), name = Next();
            long baseSalary = NextLong();
            Employee e;
            if (kind == "M") e = new Manager(name, baseSalary, NextLong());
            else if (kind == "I") e = new Intern(name, baseSalary);
            else e = new Employee(name, baseSalary);
            Console.WriteLine(e.Name + " " + e.Salary());
            total += e.Salary();
        }
        Console.WriteLine("total " + total);
    }
}
