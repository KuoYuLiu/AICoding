using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    class Person {
        public string Name;
        public int Age;

        public Person(string name, int age) {
            Name = name;
            Age = age;
        }

        public virtual string Introduce() {
            return "I am " + Name + ", " + Age + " years old.";
        }
    }

    class Student : Person {
        public string School;

        public Student(string name, int age, string school) : base(name, age) {
            School = school;
        }

        public override string Introduce() {
            return base.Introduce() + " I study at " + School + ".";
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
        for (int i = 0; i < n; i++) {
            string kind = Next(), name = Next();
            int age = NextInt();
            Person p;
            if (kind == "S") p = new Student(name, age, Next());
            else p = new Person(name, age);
            Console.WriteLine(p.Introduce());
        }
    }
}
